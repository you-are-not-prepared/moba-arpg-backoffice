import { Card } from '../components/common';

export function ComingSoon({ title }: { title: string }) {
  return (
    <>
      <div className="page-head"><h1>{title}</h1></div>
      <Card>
        <div className="empty">This page isn't built yet. It's coming in a later version of the backoffice.</div>
      </Card>
    </>
  );
}
