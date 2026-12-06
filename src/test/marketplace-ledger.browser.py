"""Saved-record checks: run with a temporary buyer session and seller storage state.
Set MUVASY_TEST_LISTING and MUVASY_TEST_SELLER_STATE to disposable test fixtures.
Checkout calls the transaction RPC directly; workflow registration is tested after save.
"""
import asyncio
import os
import uuid
from datetime import datetime
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

async def authenticated_api(context):
    page = await context.new_page()
    reads = []
    page.on('request', lambda req: reads.append(req) if '/rpc/wallet_balances' in req.url else None)
    await page.goto('http://localhost:8080/wallet', wait_until='networkidle')
    assert reads, 'Expected an authenticated wallet read'
    request = reads[-1]
    headers = await request.all_headers()
    headers = {k: v for k, v in headers.items() if k.lower() in ['authorization', 'apikey', 'content-type']}
    base = request.url.split('/rpc/')[0]
    async def rpc(name, data):
        response = await context.request.post(base + '/rpc/' + name, headers=headers, data=data)
        return response.status, await response.json()
    async def read(path):
        response = await context.request.get(base + '/' + path, headers=headers)
        assert response.status == 200
        return await response.json()
    return page, rpc, read

def timestamp(value):
    return datetime.fromisoformat(value.replace('Z', '+00:00'))

async def main():
    listing = os.environ['MUVASY_TEST_LISTING']
    seller_state = os.environ['MUVASY_TEST_SELLER_STATE']
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        buyer = await signed_in_context(browser, viewport={'width':390, 'height':844})
        seller = await browser.new_context(storage_state=seller_state)
        buyer_page, buy, read = await authenticated_api(buyer)
        seller_page, sell, seller_read = await authenticated_api(seller)
        status, creator_limit = await buy('creator_withdraw', {'cents':999, 'key':str(uuid.uuid4())})
        assert status == 400 and '$10 and $100' in creator_limit['message']
        status, creator_limit = await buy('creator_withdraw', {'cents':10001, 'key':str(uuid.uuid4())})
        assert status == 400 and '$10 and $100' in creator_limit['message']
        print('PASS: creator withdrawal minimum $10 and maximum $100')
        for action, label in [('pay_seller','Pay seller'), ('refund_buyer','Refund buyer'), ('split','Split 50/50')]:
            _, before = await buy('wallet_balances', {})
            _, seller_before = await sell('wallet_balances', {})
            await buyer_page.goto('http://localhost:8080/listing/' + listing, wait_until='networkidle')
            await buyer_page.get_by_role('button', name='Add to Cart', exact=True).click()
            await buyer_page.get_by_text('Added to your cart', exact=True).wait_for()
            key = str(uuid.uuid4())
            status, payment = await buy('demo_checkout', {'key':key})
            assert status == 200, payment
            status, retry = await buy('demo_checkout', {'key':key})
            assert status == 200 and retry == payment, 'Checkout retry changed its result'
            order_id = payment['orders'][0]
            orders = await read('orders?id=eq.' + order_id)
            order = orders[0]
            assert abs((timestamp(order['send_deadline'])-timestamp(order['created_at'])).total_seconds()-86400) < 1
            status, _ = await buy('order_action', {'order_id':order_id, 'action':'send'})
            assert status == 400, 'Buyer must not mark seller delivery'
            status, sent = await sell('order_action', {'order_id':order_id, 'action':'send'})
            assert status == 200, sent
            orders = await read('orders?id=eq.' + order_id)
            events = await read('order_events?order_id=eq.' + order_id + '&status=eq.sent')
            assert abs((timestamp(orders[0]['confirm_deadline'])-timestamp(events[0]['created_at'])).total_seconds()-172800) < 1
            await buyer_page.goto('http://localhost:8080/chat/' + order_id, wait_until='networkidle')
            await buyer_page.get_by_role('button', name='Report a problem', exact=True).click()
            await buyer_page.get_by_label('What happened?', exact=True).fill('The delivered item does not match the order.')
            await buyer_page.get_by_role('button', name='Open dispute', exact=True).click()
            await buyer_page.get_by_text('Dispute opened — money remains protected', exact=True).wait_for()
            await buyer_page.goto('http://localhost:8080/admin', wait_until='networkidle')
            await buyer_page.get_by_role('tab', name='Disputes', exact=True).click()
            await buyer_page.get_by_label('Written decision', exact=True).fill('Evidence reviewed for this disposable verification order.')
            await buyer_page.get_by_role('button', name=label, exact=True).click()
            await buyer_page.get_by_text('Dispute resolved', exact=True).wait_for()
            await buyer_page.reload(wait_until='networkidle')
            await buyer_page.get_by_role('tab', name='Disputes', exact=True).click()
            assert await buyer_page.get_by_text('resolved', exact=True).count() > 0
            _, after = await buy('wallet_balances', {})
            _, seller_after = await sell('wallet_balances', {})
            assert after['spend']-before['spend'] == (1001 if action=='refund_buyer' else 501 if action=='split' else 0)
            assert seller_after['cash']-seller_before['cash'] == (901 if action=='pay_seller' else 450 if action=='split' else 0)
            status, _ = await buy('resolve_dispute', {'target_order':order_id, 'action':action, 'written_decision':'Repeated test decision must not pay twice.'})
            assert status == 400, 'A resolved dispute must not pay twice'
            print('PASS:', action, '24-hour send / 48-hour confirmation, idempotent checkout and balanced payout amounts')
        await browser.close()

asyncio.run(main())
