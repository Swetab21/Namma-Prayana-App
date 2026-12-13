const scenes = [
  {
    place: "Hampi",
    asset: "/scenery/hampi.webp",
    source: "https://commons.wikimedia.org/wiki/File:Hampi,_India,_Sunset_on_top_of_Matanga_Hill.jpg",
    photographer: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    place: "Belur",
    asset: "/scenery/belur.webp",
    source: "https://commons.wikimedia.org/wiki/File:Belur_Chennakeshava_Temple.jpg",
    photographer: "Jimmyg2k",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    place: "Halebidu",
    asset: "/scenery/halebidu.webp",
    source: "https://commons.wikimedia.org/wiki/File:Hoysaleswara_Temple_at_Halebidu.jpg",
    photographer: "Rohit Sharma",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
];

export function ScenicBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-96 sm:h-[42rem]">
      <div className="grid h-full grid-cols-2 grid-rows-2 sm:grid-cols-3 sm:grid-rows-1">
        {scenes.map(({ place, asset }, index) => (
          <div
            key={place}
            className={index === 0 ? "col-span-2 bg-cover bg-center sm:col-span-1" : "bg-cover bg-center"}
            style={{ backgroundImage: `url("${asset}")` }}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-[#0b1026]/70 via-[#0b1026]/65 to-[#0b1026]" />
    </div>
  );
}

export function ScenicPhotoCredits() {
  return (
    <details className="mx-auto mt-8 max-w-xl text-left text-xs text-slate-200">
      <summary className="w-fit cursor-pointer underline underline-offset-4">Scenic photo credits</summary>
      <ul className="mt-2 space-y-1">
        {scenes.map(({ place, source, photographer, license, licenseUrl }) => (
          <li key={place}>
            <a href={source} className="underline">{place}</a> by {photographer} ·{" "}
            <a href={licenseUrl} className="underline">{license}</a> · Resized and cropped for display
          </li>
        ))}
      </ul>
    </details>
  );
}
