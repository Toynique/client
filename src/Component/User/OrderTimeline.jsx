import { orderTimeline } from '../../utils/orderTimeline';

const when = time => time && new Date(time).toLocaleString('en-IN', {
  day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit',
});

const OrderTimeline = ({ order }) => {
  const steps = orderTimeline(order);
  if (!steps.length) return null;
  return (
    <ol className="tn-timeline" aria-label={`Progress of order ${order._id}`}>
      {steps.map(step => (
        <li key={step.key} className={`is-${step.state}`} aria-current={step.state === 'current' ? 'step' : undefined}>
          <b>{step.label}</b>
          {step.time && <time dateTime={step.time}>{when(step.time)}</time>}
        </li>
      ))}
    </ol>
  );
};

export default OrderTimeline;
