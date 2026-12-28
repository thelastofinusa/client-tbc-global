import { QuickHero } from "../_components/quick-hero";
import { Partners } from "./_components/partners";

export default function Partner() {
  return (
    <div className="flex-1 divide-y overflow-x-clip">
      <QuickHero
        eyebrow="Partner With Us"
        title={
          <>
            Together in faith,{" "}
            <em className="text-primary not-italic">partners in grace.</em>
          </>
        }
        description="Partnership is how we sustain weekly gatherings, serve families in Kudenda, Kaduna, and grow practical initiatives year-round."
      />
      <Partners />
    </div>
  );
}
