UPDATE public.profiles SET avatar_key=username WHERE username LIKE 'player\_%' AND avatar_key='clipqueen';
CREATE OR REPLACE FUNCTION public.on_muvasy_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='public' AS $$
DECLARE uname text; tx uuid:=gen_random_uuid();
BEGIN
  uname:=lower(regexp_replace(coalesce(NEW.raw_user_meta_data->>'username','player_'||substr(NEW.id::text,1,8)),'[^a-zA-Z0-9_]','','g'));
  IF length(uname)<3 THEN RAISE EXCEPTION 'Username must have at least 3 characters'; END IF;
  INSERT INTO public.profiles(id,username,display_name,avatar_key) VALUES(NEW.id,uname,coalesce(NEW.raw_user_meta_data->>'username',uname),uname);
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'user');
  INSERT INTO public.follows VALUES(NEW.id,'00000000-0000-4000-8000-000000000008');
  INSERT INTO public.ledger_accounts VALUES(NEW.id::text||':spend',NEW.id,'spend'),(NEW.id::text||':cash',NEW.id,'cash');
  INSERT INTO public.ledger_entries(transaction_id,account_id,amount_cents,description) VALUES(tx,NEW.id::text||':spend',2450,'Welcome demo balance'),(tx,'external-demo',-2450,'Welcome demo balance');
  INSERT INTO public.notifications(user_id,body) VALUES(NEW.id,'Welcome to Muvasy! Your $24.50 demo balance is ready.');
  RETURN NEW;
END $$;
INSERT INTO public.notifications(user_id,body)
SELECT p.id,'Welcome to Muvasy! Your $24.50 demo balance is ready.' FROM public.profiles p WHERE p.username LIKE 'player\_%' AND NOT EXISTS (SELECT 1 FROM public.notifications n WHERE n.user_id=p.id AND n.body LIKE 'Welcome to Muvasy!%');