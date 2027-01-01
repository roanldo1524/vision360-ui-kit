/* Cada video educativo es una composición. El id = nombre del proyecto en ../proyectos/.
   Los tiempos de voz y subtítulos salen de public/<id>/timeline.json (motor/remotion_prep.py). */
import React from "react";
import {CalculateMetadataFunction, Composition, staticFile} from "remotion";
import type {Timeline} from "./kit";
import {MaizAuxilio} from "./videos/MaizAuxilio";
import {Arrieras} from "./videos/Arrieras";
import {Rayos} from "./videos/Rayos";
import {PlantasSecretos} from "./videos/PlantasSecretos";
import {Roya} from "./videos/Roya";
import {BrocaCafe} from "./videos/Broca";
import {Raices} from "./videos/Raices";
import {GalloSecretos} from "./videos/Gallo";
import {CicloFases} from "./videos/CicloFases";
import {GotaPapa} from "./videos/Gota";
import {UreaAire} from "./videos/Urea";
import {VacaEstomago} from "./videos/Vaca";
import {SigatokaNegra} from "./videos/Sigatoka";
import {NodulosFrijol} from "./videos/Nodulos";
import {HuevoColor} from "./videos/Huevo";
import {FelizAno2027} from "./videos/FelizAno";
import {FelizAnoElegante} from "./videos/FelizAnoElegante";

type Props = {tl: Timeline | null};
const meta = (id: string): CalculateMetadataFunction<Props> => async () => {
  const tl: Timeline = await (await fetch(staticFile(`${id}/timeline.json`))).json();
  return {durationInFrames: Math.ceil(tl.dur * 30), props: {tl}};
};

const VIDEOS: {id: string; C: React.FC<{tl: Timeline}>}[] = [
  {id: "2026-12-08-1", C: MaizAuxilio},
  {id: "2026-12-08-2", C: Arrieras},
  {id: "2026-12-08-3", C: Rayos},
  {id: "2026-12-09-1", C: PlantasSecretos},
  {id: "2026-12-09-2", C: Roya},
  {id: "2026-12-09-3", C: BrocaCafe},
  {id: "2026-12-09-4", C: Raices},
  {id: "2026-12-09-5", C: GalloSecretos},
  {id: "miciclo-01", C: CicloFases},
  {id: "2026-12-10-1", C: GotaPapa},
  {id: "2026-12-10-2", C: UreaAire},
  {id: "2026-12-10-3", C: VacaEstomago},
  {id: "2026-12-13-1", C: SigatokaNegra},
  {id: "2026-12-13-2", C: NodulosFrijol},
  {id: "2026-12-13-3", C: HuevoColor},
  {id: "feliz-2027", C: FelizAno2027},
  {id: "feliz-2027-emotivo", C: FelizAnoElegante},
];

export const RemotionRoot: React.FC = () => (
  <>
    {VIDEOS.map(({id, C}) => (
      <Composition key={id} id={id} component={({tl}: Props) => (tl ? <C tl={tl} /> : null)} durationInFrames={900} fps={30} width={1080} height={1920}
        defaultProps={{tl: null}} calculateMetadata={meta(id)} />
    ))}
  </>
);
