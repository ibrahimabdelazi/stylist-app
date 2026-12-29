// أيقونات خطية بنفس السُمك
const PATHS = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  hanger: "M12 9V7.6c0-1 1.6-1.3 1.6-2.9A1.7 1.7 0 0 0 12 3a1.7 1.7 0 0 0-1.7 1.6M12 9L3.4 15.6c-.8.6-.4 1.9.6 1.9h16c1 0 1.4-1.3.6-1.9z",
  look: "M11 3q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9zM19 3v4M17 5h4", // نجمة اللوجو
  bag: "M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 4-6 8-6s7.4 2 8 6",
  plus: "M12 5v14M5 12h14",
  cam: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  back: "M9 5l7 7-7 7",
  next: "M15 5l-7 7 7 7",
  heart: "M12 20s-8-5-8-10.5A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.5C20 15 12 20 12 20z",
  swap: "M4 8h13l-3-3M20 16H7l3 3",
  chat: "M4 5h16v11H10l-5 4v-4H4z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16.5 16.5L21 21",
  pin: "M12 21s7-6 7-11.5A7 7 0 0 0 5 9.5C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  tag: "M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  x: "M6 6l12 12M18 6L6 18",
  edit: "M4 20h4L19 9l-4-4L4 16z",
  filter: "M4 7h16M7 12h10M10 17h4",
  link: "M10 14l4-4M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 13l2-2a3.5 3.5 0 0 0-5-5l-2 2",
  trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13",
  phone: "M6 3h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z",
};
export type IconName = keyof typeof PATHS;

export default function Icon({ name, size = 22, width = 1.8, fill = "none" }: { name: IconName; size?: number; width?: number; fill?: string }) {
  return <svg className={`icon ${name === "back" || name === "next" ? "turn" : ""}`} aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>;
}

export const Star = ({ size = 16 }: { size?: number }) => <svg className="icon star" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"><path fill="currentColor" d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z" /></svg>;
