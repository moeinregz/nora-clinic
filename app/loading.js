// اسکلت صفحه هنگام بارگذاری (به‌جای اسپینر)
export default function Loading() {
  return (
    <div className="skp" role="status" aria-label="در حال بارگذاری">
      <div className="w skg">
        <div className="skc">
          <i className="skl" style={{ width: 190, height: 28, borderRadius: 99 }} />
          <i className="skl" style={{ width: '90%', height: 52 }} />
          <i className="skl" style={{ width: '62%', height: 52 }} />
          <i className="skl" style={{ width: '75%', height: 18, marginTop: 8 }} />
          <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
            <i className="skl" style={{ width: 170, height: 52, borderRadius: 12 }} />
            <i className="skl" style={{ width: 130, height: 52, borderRadius: 12 }} />
          </div>
        </div>
        <i className="skl" style={{ height: 320, borderRadius: 28 }} />
      </div>
    </div>
  );
}
