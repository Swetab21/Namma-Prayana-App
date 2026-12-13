const scenes = [
  {
    place: "Hampi",
    asset: "/scenery/hampi.webp",
    source: "https://commons.wikimedia.org/wiki/File:Hampi,_India,_Rocky_landscape_of_Hampi,_Granite_rocks_of_Matanga_Hill.jpg",
    photographer: "Vyacheslav Argenberg",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    place: "Belur",
    asset: "/scenery/belur.webp",
    source: "https://commons.wikimedia.org/wiki/File:12th-century_Belur_Vaishnavism_Hindu_temples_complex,_main_shrine_exterior_Shiva_Nataraja_on_right_panel.jpg",
    photographer: "Ms Sarah Welch",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  {
    place: "Halebidu",
    asset: "/scenery/halebidu.webp",
    source: "https://commons.wikimedia.org/wiki/File:Intricately_Carved_Exterior_of_Hoysaleshwara_Temple,_Halebidu,_Karnataka.jpg",
    photographer: "StonesThatRemember",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
];

export function ScenicBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[#0b1026]">
      <div className="grid h-full grid-cols-2 grid-rows-2 sm:grid-cols-3 sm:grid-rows-1">
        {scenes.map(({ place, asset }, index) => (
          <div
            key={place}
            className={index === 0 ? "col-span-2 bg-cover bg-center sm:col-span-1" : "bg-cover bg-center"}
            style={{ backgroundImage: `url("${asset}")` }}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-[#0b1026]/75 via-[#0b1026]/65 to-[#0b1026]/80" />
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
