import { queryOptions, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Bell, Star } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useMarket } from "./marketplace-provider";
import { Icon, Panel, Creator, Section } from "./marketplace-ui";
import { compact, relativeTime, type Profile } from "@/lib/marketplace";

function useNotifications() {
  const { user } = useMarket();
  return useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notifications")
        .select("id,body,is_read,created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function UnreadCount() {
  const notices = useNotifications();
  const count = notices.data?.filter((n) => !n.is_read).length ?? 0;
  return count > 0 ? <span className="unread-badge">{count > 99 ? "99+" : count}</span> : null;
}

export function Notifications() {
  return (
    <Link to="/notifications" className="notification-link" aria-label="Notifications">
      <Bell size={22} strokeWidth={1.7} />
      <UnreadCount />
    </Link>
  );
}

export function SellerBadges({ sellerId }: { sellerId: string }) {
  const badges = useQuery({
    queryKey: ["badges", sellerId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("seller_badges", { target_seller: sellerId });
      if (error) throw error;
      return data as { instant: boolean; trusted: boolean; finished: number };
    },
  });
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {badges.data?.instant ? (
        <span className="status-pill">
          <Icon name="admin-34-lightning" />
          Instant · earned from real delivery history
        </span>
      ) : null}
      <p className="text-xs text-muted-foreground w-full">
        Instant badge: earned automatically when the average send time over the seller's last 10
        finished orders is under 30 minutes (minimum 3 orders).
        {badges.data && !badges.data.instant ? " This seller has not earned it yet." : ""}
      </p>
      {badges.data?.trusted && (
        <span className="status-pill">
          <Icon name="admin-03-shield-check" />
          Trusted seller
        </span>
      )}
    </div>
  );
}

export function savedReviewsQuery(listingId?: string, sellerId?: string) {
  return queryOptions({
    queryKey: ["reviews", listingId, sellerId],
    enabled: Boolean(listingId || sellerId),
    queryFn: async () => {
      let query = supabase.from("reviews").select("id,stars,body,created_at,is_demo");
      if (listingId) query = query.eq("listing_id", listingId);
      else if (sellerId) query = query.eq("seller_id", sellerId);
      else return [];
      const { data, error } = await query.order("created_at", { ascending: false }).limit(30);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function SavedReviews({
  listingId,
  sellerId,
  seller,
}: {
  listingId?: string;
  sellerId?: string;
  seller?: Profile;
}) {
  const reviews = useQuery(savedReviewsQuery(listingId, sellerId));
  const content = (
    <>
      {seller && (
        <Panel className="review-summary">
          <strong>{Number(seller.rating).toFixed(1)} seller rating</strong>
          <span>{compact(seller.sales_count)} completed demo sales</span>
          <span>
            {reviews.data?.length ?? 0} written {reviews.data?.length === 1 ? "review" : "reviews"} shown
          </span>
        </Panel>
      )}
      {reviews.data?.length ? (
        reviews.data.map((r) => (
          <Panel key={r.id}>
            <p className="flex gap-1 text-gold mb-3">
              {Array.from({ length: r.stars }, (_, i) => (
                <Star key={i} size={14} />
              ))}
            </p>
            <p>{r.body}</p>
            <span className="text-muted-foreground text-xs">
              {relativeTime(r.created_at)}{r.is_demo ? " · Showcase seller review" : " · Verified buyer"}
            </span>
          </Panel>
        ))
      ) : (
        <Panel>
          <p className="text-muted-foreground">No written reviews for this item yet.</p>
        </Panel>
      )}
    </>
  );
  return listingId ? <Section title={`Reviews (${reviews.data?.length ?? 0})`}>{content}</Section> : content;
}

export function ReviewForm({ orderId }: { orderId: string }) {
  const { user, run } = useMarket();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [body, setBody] = useState("");
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Button variant="outline" className="mt-3" disabled={saved} onClick={() => setOpen(!open)}>
        {saved ? "Review submitted" : "Write a review"}
      </Button>
      {open && (
        <form
          className="mt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!user) return;
            if (
              await run(
                () =>
                  supabase
                    .from("reviews")
                    .insert({ order_id: orderId, buyer_id: user.id, stars, body }),
                "Review saved",
              )
            ) {
              setSaved(true);
              setOpen(false);
            }
          }}
        >
          <div className="flex gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <Button
                key={n}
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${n} stars`}
                aria-pressed={stars >= n}
                onClick={() => setStars(n)}
              >
                <Star className={stars >= n ? "text-gold" : "text-muted-foreground"} />
              </Button>
            ))}
          </div>
          <label htmlFor={`review-${orderId}`}>Your review</label>
          <textarea
            required
            id={`review-${orderId}`}
            maxLength={500}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <Button type="submit" className="mt-3">
            Submit review
          </Button>
        </form>
      )}
    </>
  );
}

export function ProfileFollowing({
  profileId,
  profiles,
}: {
  profileId: string;
  profiles: Profile[];
}) {
  const follows = useQuery({
    queryKey: ["follows", profileId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("follows")
        .select("profile_id")
        .eq("user_id", profileId)
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
  const people = profiles.filter((p) => follows.data?.some((f) => f.profile_id === p.id));
  return (
    <div className="mb-6">
      <p className="text-muted-foreground text-xs mb-4">
        {follows.data?.length ?? 0} public followed {follows.data?.length === 1 ? "shop" : "shops"}
      </p>
      {people.length ? (
        <div className="creators-row">
          {people.map((p) => (
            <Creator key={p.id} profile={p} />
          ))}
        </div>
      ) : (
        <p className="text-muted-foreground">Not following any public shops yet.</p>
      )}
    </div>
  );
}

export function PrivateProof({ path }: { path: string }) {
  const proof = useQuery({
    queryKey: ["proof", path],
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from("order-proofs")
        .createSignedUrl(path, 300);
      if (error) throw error;
      return data.signedUrl;
    },
  });
  return proof.data ? (
    <img className="proof-image" src={proof.data} alt="Private order image proof" />
  ) : (
    <p className="text-muted-foreground text-xs">
      {proof.error ? "Proof image unavailable" : "Loading proof image…"}
    </p>
  );
}

export function PostActivity({ postId }: { postId: string }) {
  const { user, requireUser, run } = useMarket();
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const activity = useQuery({
    queryKey: ["post-activity", postId, user?.id],
    queryFn: async () => {
      const [count, myLike, comments] = await Promise.all([
        supabase
          .from("likes")
          .select("post_id", { head: true, count: "exact" })
          .eq("post_id", postId),
        user
          ? supabase
              .from("likes")
              .select("post_id")
              .eq("post_id", postId)
              .eq("user_id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
        supabase
          .from("comments")
          .select("id,body,created_at")
          .eq("post_id", postId)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);
      for (const result of [count, myLike, comments]) if (result.error) throw result.error;
      return { count: count.count ?? 0, liked: !!myLike.data, comments: comments.data ?? [] };
    },
  });
  return (
    <>
      <div className="post-actions">
        <Button
          variant="ghost"
          size="sm"
          aria-pressed={activity.data?.liked ?? false}
          onClick={async () => {
            const u = requireUser();
            if (!u) return;
            if (
              await run(
                () =>
                  activity.data?.liked
                    ? supabase.from("likes").delete().eq("post_id", postId).eq("user_id", u.id)
                    : supabase.from("likes").upsert({ post_id: postId, user_id: u.id }),
                activity.data?.liked ? "Like removed" : "Post liked",
              )
            )
              void activity.refetch();
          }}
        >
          <Icon name="social-01-heart-like" />
          {activity.data?.count ?? 0} {activity.data?.liked ? "Liked" : "Like"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(!open)}>
          <Icon name="social-02-comment-bubble" />
          {activity.data?.comments.length ?? 0} Comment
        </Button>
      </div>
      {open && (
        <>
          <form
            className="chat-input mt-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const u = requireUser();
              if (!u || !comment.trim()) return;
              if (
                await run(
                  () =>
                    supabase
                      .from("comments")
                      .insert({ post_id: postId, user_id: u.id, body: comment }),
                  "Comment posted",
                )
              ) {
                setComment("");
                void activity.refetch();
              }
            }}
          >
            <input
              aria-label="Your comment"
              required
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment…"
            />
            <Button type="submit">Send</Button>
          </form>
          {activity.data?.comments.map((c) => (
            <div className="mt-3 border-t pt-3" key={c.id}>
              <p className="text-xs">{c.body}</p>
              <span className="text-muted-foreground text-xs">{relativeTime(c.created_at)}</span>
            </div>
          ))}
        </>
      )}
    </>
  );
}
