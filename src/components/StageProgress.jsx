export default function StageProgress({ currentStage, totalStages = 8 }) {
  const labels = [
    'Ticket',
    'Heart',
    'Vault',
    'New Year',
    'Scratch',
    'Memories',
    'Rockets',
    'Letter',
  ];

  return (
    <div className="stage-progress-pill" aria-label={`Stage ${currentStage} of ${totalStages}`}>
      {Array.from({ length: totalStages }, (_, idx) => {
        const num = idx + 1;
        const cls = num === currentStage ? 'active' : num < currentStage ? 'done' : '';
        return <span key={num} className={`stage-dot ${cls}`} />;
      })}
      <span className="stage-progress-label">
        0{currentStage} • {labels[currentStage - 1] || ''}
      </span>
    </div>
  );
}
