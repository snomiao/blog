import { useLocale } from "next-intlayer/server";

export function FormattedDate({ date }: { date: Date }) {
  const { locale } = useLocale();

  return (
    <time dateTime={date.toISOString()}>
      {date.toLocaleDateString(locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })}
    </time>
  );
}
