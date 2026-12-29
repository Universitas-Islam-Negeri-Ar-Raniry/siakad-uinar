import { hitungPerubahan } from "../utils";
import Arah from "./arah";

type Props = { nilai: number; lalu: number };

export default function Perubahan({ nilai, lalu }: Readonly<Props>) {
   const persen = hitungPerubahan(nilai, lalu);
   if (persen === null) return <span className="text-muted-foreground">—</span>;
   return <Arah selisih={persen}>{Math.abs(persen)}%</Arah>;
}
