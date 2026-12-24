import BookLink from './BookLink';
import StepShow from './StepShow';

/** A healthy molar that opens up layer by layer. */
export default function Anatomy() {
  return (
    <StepShow
      id="layers" eyebrow="Know your teeth" heading="Inside a healthy tooth" scene="tooth" poster="tooth-open" from={1} numbered={false}
      alt="A tooth opened up to show enamel, dentin, pulp and root"
      steps={[
        ['Enamel', 'The shiny shell. Nothing in your body is harder.'],
        ['Dentin', 'The warm layer underneath. It cushions every bite.'],
        ['Pulp', 'The living middle, full of nerves and blood vessels.'],
        ['Root', 'Wrapped in thin cementum, it anchors the tooth to the jaw.'],
      ]}
    ><p>A quick look now saves a big fix later.</p><BookLink className="button light">Book a checkup</BookLink></StepShow>
  );
}
