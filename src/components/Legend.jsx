export default function Legend({ subIssueLabel }) {
  return (
    <div className="absolute bottom-10 left-4 bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-slate-100 p-4 z-10 min-w-50">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
        Concern Level
      </p>
      {subIssueLabel && (
        <p className="text-xs text-slate-600 font-semibold mb-3 leading-tight">{subIssueLabel}</p>
      )}
      <div
        className="h-4 w-full rounded-lg mb-2"
        style={{
          background: 'linear-gradient(90deg, #eff6ff 0%, #bfdbfe 20%, #fecaca 40%, #ef4444 65%, #b91c1c 85%, #7f1d1d 100%)',
        }}
      />
      <div className="flex justify-between">
        <div className="text-center">
          <div className="w-3 h-3 rounded-sm bg-blue-100 border border-blue-200 mx-auto mb-0.5" />
          <span className="text-xs text-slate-500">Low</span>
        </div>
        <div className="text-center">
          <div className="w-3 h-3 rounded-sm bg-red-200 border border-red-300 mx-auto mb-0.5" />
          <span className="text-xs text-slate-500">Moderate</span>
        </div>
        <div className="text-center">
          <div className="w-3 h-3 rounded-sm bg-red-800 border border-red-900 mx-auto mb-0.5" />
          <span className="text-xs text-slate-500">High</span>
        </div>
      </div>
    </div>
  );
}
