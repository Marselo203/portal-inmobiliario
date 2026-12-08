import { formatDate } from "@/lib/format";
import type { PanelProperty } from "@/modules/properties/dto";
import { DECISION_LABELS } from "@/modules/properties/status";

export function ReviewHistory({ reviews }: { reviews: PanelProperty["reviews"] }) {
  if (reviews.length === 0) return null;
  return (
    <section>
      <h2 className="text-lg font-bold">Historial de revisión</h2>
      <ol className="mt-2 divide-y rounded-2xl border bg-surface">
        {reviews.map((review) => (
          <li key={review.id} className="p-4">
            <p className="font-semibold">{DECISION_LABELS[review.decision]}</p>
            <p className="text-sm text-muted-foreground">
              {review.supervisorName}, {formatDate(review.createdAt)}
            </p>
            {review.observations && <p className="mt-2 whitespace-pre-line">{review.observations}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
