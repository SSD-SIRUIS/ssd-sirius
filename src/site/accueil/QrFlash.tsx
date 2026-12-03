import QRCode from "qrcode";
import { LogoApple, LogoPlay } from "../ui/LogosStores";

const LIEN = "https://link-my.app/flash-market-install";

// Bloc d'installation de Flash Market : QR code (rendu côté serveur) et liens des stores.
export default async function QrFlash() {
  const svg = await QRCode.toString(LIEN, { type: "svg", margin: 0, color: { dark: "#0b0b0f", light: "#ffffff" }, errorCorrectionLevel: "M" });
  return (
    <div className="flex flex-col gap-8 rounded-[28px] bg-white/[0.06] p-7 ring-1 ring-white/10 sm:flex-row sm:items-center">
      <div className="size-36 shrink-0 rounded-2xl bg-white p-3 [&_svg]:h-full [&_svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} aria-label="QR code pour installer Flash Market" role="img" />
      <div>
        <p className="text-[24px] font-semibold tracking-[-0.03em]">Installez-la. Jugez par vous-même.</p>
        <p className="mt-2 text-[15px] text-white/60">Scannez le code avec votre téléphone, ou choisissez votre store.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={LIEN} target="_blank" rel="noopener" className="bouton bouton-blanc !min-h-11 !text-[15px]">
            <LogoApple /> App Store
          </a>
          <a href={LIEN} target="_blank" rel="noopener" className="bouton !min-h-11 !text-[15px] bg-white/10 text-white hover:bg-white/20">
            <LogoPlay /> Google Play
          </a>
        </div>
      </div>
    </div>
  );
}
