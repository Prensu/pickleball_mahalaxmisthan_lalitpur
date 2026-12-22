import Link from "next/link";
export function PageIntro({
  label,
  title,
  intro,
}: {
  label: string;
  title: string;
  intro: string;
}) {
  return (
    <div className="page-intro">
      <div className="wrap">
        <p className="breadcrumb">
          <Link href="/">Home</Link> <span>/</span> {label}
        </p>
        <p className="kicker">
          <span />
          {label}
        </p>
        <h1>{title}</h1>
        <p className="lead">{intro}</p>
      </div>
    </div>
  );
}
