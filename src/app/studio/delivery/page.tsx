import Link from "next/link";
import { DeliveryEstimator } from "@/components/delivery-estimator";

export const metadata = {
  title: "Gallery Delivery — The Studio",
};

export default function StudioDeliveryPage() {
  return (
    <div className="px-5 md:px-8 py-10 md:py-12 max-w-2xl">
      <p className="text-xs uppercase tracking-widest opacity-40 mb-4" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>
        After the shoot
      </p>
      <h1 className="text-4xl md:text-5xl font-light italic mb-2" style={{ color: "var(--charcoal)", fontFamily: "var(--font-heading)" }}>
        Gallery Delivery
      </h1>
      <p className="text-base opacity-50 mb-10 leading-relaxed" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
        Find a delivery date you can keep before you promise one. Then add it to your editing list so it doesn&apos;t slip.
      </p>
      <DeliveryEstimator />
      <Link
        href="/studio/planner?tab=edits"
        className="mt-10 inline-block text-xs uppercase tracking-widest"
        style={{ color: "var(--clay)", fontFamily: "var(--font-body)" }}
      >
        Add it to your editing list →
      </Link>
    </div>
  );
}
