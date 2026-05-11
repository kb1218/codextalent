export default function StatCard({ label, value, subtext }) {
  return (
    <article className="card-surface flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <p className="section-kicker">{label}</p>
        <h3 className="mt-4 break-words text-3xl font-semibold tracking-tight text-slate-900 sm:text-[2rem]">{value}</h3>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-500">{subtext}</p>
    </article>
  );
}
