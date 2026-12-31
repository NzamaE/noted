const paths = {
  logo: "M5 7h14M5 12h14M5 17h9",
  today: "M5 5h14v15H5zM5 9h14M8 3v4M16 3v4M9 13h3v3H9z",
  notes: "M4 6h12M4 11h9M4 16h5M13 19l1-3 5-5 2 2-5 5z",
  spark: "M10 5l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM18 3v5M15.5 5.5h5",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5",
  check: "M5 12l5 5 9-10",
  doc: "M5 4h14v11l-5 5H5zM14 20v-5h5M8 9h8M8 12h5",
    clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 2",
  close: "M6 6l12 12M18 6L6 18",
  flag: "M5 21V4h10l1 2h4v10h-8l-1-2H5",
  pencil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3",
plus: "M12 5v14M5 12h14",
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}