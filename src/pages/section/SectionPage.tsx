import { Card, Empty } from "@/shared/ui";

/** Заглушка раздела, пока его API не подключено. */
export function SectionPage({ title }: { title: string }) {
  return (
    <Card>
      <Empty title={`Раздел «${title}» подключается`}>
        Экран появится, когда к нему будут подключены методы API.
      </Empty>
    </Card>
  );
}
