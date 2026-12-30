import { FileText, GraduationCap } from "lucide-react";
import { formatAngka, formatDesimal, formatTahun, semesterKeTahun, type Dashboard } from "../utils";
import AngkaLulusan from "./angka-lulusan";
import KesesuaianKerja from "./kesesuaian-kerja";
import KolomLulusan from "./kolom-lulusan";
import TautanDetail from "./tautan-detail";
import { TRACER_KOSONG } from "./tracer-kosong";
import WaktuTunggu from "./waktu-tunggu";

const TANPA_TRACER = "SIAKAD belum menyimpan data tracer study, jadi angkanya masih nol.";

export default function IsiLulusan({ data }: Readonly<{ data: Dashboard["lulusan_tahunan"] }>) {
   const { tahun } = data;
   const kosong = (nama: string) => `Pada Tahun Akademik ${tahun} belum ada data ${nama}`;

   return (
      <div className="@container flex flex-1 flex-col gap-4">
         <div className="grid flex-1 @2xl:grid-cols-2 @4xl:grid-cols-4">
            <KolomLulusan judul="Rerata IPK Lulusan" info="Rerata IPK akhir lulusan. IPK kosong atau nol tidak ikut dihitung." data={data}>
               {({ jenjang, tahun_ini, tahun_lalu }) => (
                  <AngkaLulusan
                     ikon={FileText}
                     nilai={tahun_ini?.rerata_ipk ?? null}
                     lalu={tahun_lalu?.rerata_ipk ?? null}
                     format={(nilai) => formatDesimal(nilai)}
                     tahun={tahun}
                     catatan={
                        tahun_ini && tahun_ini.rerata_ipk !== null
                           ? `Dari ${formatAngka(tahun_ini.terhitung_ipk)} lulusan ${jenjang}`
                           : kosong("IPK Lulusan")
                     }
                  />
               )}
            </KolomLulusan>
            <KolomLulusan
               judul="Rerata Masa Studi Lulusan"
               info="Dihitung dari semester masuk sampai semester keluar, dua semester sama dengan satu tahun."
               data={data}
            >
               {({ jenjang, tahun_ini, tahun_lalu }) => (
                  <AngkaLulusan
                     ikon={GraduationCap}
                     nilai={semesterKeTahun(tahun_ini?.rerata_masa_studi ?? null)}
                     lalu={semesterKeTahun(tahun_lalu?.rerata_masa_studi ?? null)}
                     format={(nilai) => formatAngka(nilai)}
                     satuan=" Tahun"
                     turunBaik
                     tahun={tahun}
                     catatan={
                        tahun_ini && tahun_ini.rerata_masa_studi !== null
                           ? `Dari ${formatAngka(tahun_ini.terhitung)} lulusan ${jenjang}, batas ${formatTahun(tahun_ini.batas_masa_studi)} tahun`
                           : kosong("Masa Studi Lulusan")
                     }
                  />
               )}
            </KolomLulusan>
            <KolomLulusan judul="Waktu Tunggu Lulusan" info={TANPA_TRACER} data={data}>
               {({ tahun_ini }) => <WaktuTunggu data={TRACER_KOSONG} lulusan={tahun_ini?.jumlah ?? 0} />}
            </KolomLulusan>
            <KolomLulusan judul="Kesesuaian Bidang Kerja" info={TANPA_TRACER} data={data}>
               {({ tahun_ini }) => <KesesuaianKerja data={TRACER_KOSONG} lulusan={tahun_ini?.jumlah ?? 0} />}
            </KolomLulusan>
         </div>
         <div className="flex justify-end border-t pt-3">
            <TautanDetail ke="/beranda/lulusan" judul="Lulusan" />
         </div>
      </div>
   );
}
