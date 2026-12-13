export function ScenicBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 bg-[#0b1026] bg-cover bg-no-repeat [background-position:14%_center] md:bg-center"
      style={{ backgroundImage: 'url("/scenery/stone-chariot.webp")' }}
    >
      <div className="absolute inset-0 bg-linear-to-b from-[#0b1026]/70 via-[#0b1026]/65 to-[#0b1026]/80" />
    </div>
  );
}

export function ScenicPhotoCredits() {
  return (
    <details className="mx-auto mt-8 max-w-xl text-left text-xs text-slate-200">
      <summary className="w-fit cursor-pointer underline underline-offset-4">Background photo credit</summary>
      <p className="mt-2">
        <a href="https://commons.wikimedia.org/wiki/File:The_Stone_Chariot,Hampi.jpg" className="underline">
          Stone Chariot, Hampi
        </a>{" "}by Hawinprinto ·{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">CC BY-SA 4.0</a>
        {" "}· Cropped for display
      </p>
    </details>
  );
}
