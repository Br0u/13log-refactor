import CatGallery from "../../../components/pixel-cat/CatGallery";
import SiteAtmosphere from "../../components/SiteAtmosphere";

export const metadata = { title: "小猫的排练室 | 13log" };
export default function PixelCatPage() {
  return (
    <>
      <SiteAtmosphere scene="paper" placement="feature" />
      <CatGallery />
    </>
  );
}
