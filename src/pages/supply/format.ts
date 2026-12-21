import dayjs from "dayjs";

export const fmtDate = (v: string | null | undefined) => (v ? dayjs(v).format("DD.MM.YYYY") : "—");
export const today = () => dayjs().format("YYYY-MM-DD");
