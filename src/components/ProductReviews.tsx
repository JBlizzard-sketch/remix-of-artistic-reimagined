import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/StarRating";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { User } from "lucide-react";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string | null;
  user_id: string;
}

interface ProductReviewsProps {
  productId: string;
}

export const ProductReviews = ({ productId }: ProductReviewsProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userReview, setUserReview] = useState<Review | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUserId(data.session?.user?.id ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  useEffect(() => {
    if (userId && reviews.length > 0) {
      const existing = reviews.find((r) => r.user_id === userId);
      if (existing) {
        setUserReview(existing);
        setRating(existing.rating);
        setComment(existing.comment ?? "");
      } else {
        setUserReview(null);
      }
    }
  }, [userId, reviews]);

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from("product_reviews")
      .select("*")
      .eq("product_id", productId)
      .order("created_at", { ascending: false });

    if (!error) setReviews(data || []);
    setIsLoading(false);
  };

  const handleSubmit = async () => {
    if (!userId) {
      toast.error("Please sign in to leave a review.");
      return;
    }
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (userReview) {
        const { error } = await supabase
          .from("product_reviews")
          .update({ rating, comment: comment.trim() || null })
          .eq("id", userReview.id);
        if (error) throw error;
        toast.success("Review updated!");
      } else {
        const { error } = await supabase.from("product_reviews").insert({
          product_id: productId,
          user_id: userId,
          rating,
          comment: comment.trim() || null,
        });
        if (error) throw error;
        toast.success("Review submitted!");
      }
      await fetchReviews();
    } catch (error: any) {
      toast.error(error.message || "Failed to submit review.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  return (
    <section className="space-y-8">
      <div className="flex items-center gap-4">
        <h2 className="text-3xl font-serif font-bold">Reviews</h2>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <StarRating rating={Math.round(avgRating)} size="sm" />
            <span className="text-muted-foreground text-sm">
              {avgRating.toFixed(1)} ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
            </span>
          </div>
        )}
      </div>

      {/* Review Form */}
      <div className="border rounded-lg p-6 space-y-4 bg-card">
        <h3 className="font-semibold text-lg">
          {userReview ? "Update Your Review" : "Write a Review"}
        </h3>
        {!userId && (
          <p className="text-sm text-muted-foreground">
            Please <a href="/auth" className="text-primary underline">sign in</a> to leave a review.
          </p>
        )}
        <div className="space-y-1">
          <label className="text-sm font-medium">Rating</label>
          <StarRating
            rating={rating}
            size="lg"
            interactive={!!userId}
            onRate={setRating}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Comment (optional)</label>
          <Textarea
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            disabled={!userId}
            maxLength={1000}
            rows={3}
          />
        </div>
        <Button onClick={handleSubmit} disabled={!userId || isSubmitting || rating === 0}>
          {isSubmitting ? "Submitting..." : userReview ? "Update Review" : "Submit Review"}
        </Button>
      </div>

      {/* Reviews List */}
      {isLoading ? (
        <p className="text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews yet. Be the first to review this product!</p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="border rounded-lg p-5 space-y-2 bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <StarRating rating={review.rating} size="sm" />
                </div>
                {review.created_at && (
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(review.created_at), "MMM d, yyyy")}
                  </span>
                )}
              </div>
              {review.comment && (
                <p className="text-foreground leading-relaxed">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
