import { useSearchParams } from 'react-router-dom';
import EnquiryForm from '../components/EnquiryForm.jsx';
import { PageHead } from '../components/ui.jsx';
import { PaintShoe } from '../components/StudioScenes.jsx';

export default function RequestDesign() {
  const [params] = useSearchParams();
  const product = params.get('product');
  const title = params.get('title');
  const design = params.get('design');
  const dye = params.get('section') === 'clothes' ? 'weld' : 'madder';

  return (
    <div className="page" data-dye={dye}>
      <PageHead
        tag="Made to order"
        scene={<PaintShoe />}
        title="Request a design"
        lede="Describe what you’d like us to make: a candle in your colours, shoes painted with your design, a jumper in your size. We’ll reply with a price and timing."
        dye={dye}
      />
      <div className="split">
        <div className="stitched">
          <EnquiryForm
            type="design"
            submitLabel="Send design request"
            subjectLabel="What should we make?"
            subjectPlaceholder="e.g. Painted sneakers with a sunflower pattern"
            messageLabel="Describe it"
            messagePlaceholder="Sizes, colours, materials, when you need it by…"
            showBudget
            showImages
            defaults={{ subject: title ? `A variation of: ${title}` : design ? `Something like: ${design}` : '' }}
            extra={product ? { product } : {}}
          />
        </div>
        <div>
          <span className="tag">How it works</span>
          <h2>What happens next</h2>
          <ol className="steps">
            <li>We read your request and reply within two working days.</li>
            <li>We agree on the design, price and when it will be ready.</li>
            <li>We make it and keep you posted with photos along the way.</li>
          </ol>
          <p className="muted">Online payment isn’t live yet. We’ll tell you how to pay when we confirm your order.</p>
        </div>
      </div>
    </div>
  );
}
