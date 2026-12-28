import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, CheckCircle2Icon, CircleIcon, LockIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageContainer from "@/components/layout/page-container";
import PageHeader from "@/components/page-header";
import NotFound from "@/components/not-found";
import QueryError from "@/components/query-error";
import FormAlert from "@/components/auth/form-alert";
import WajibMasuk from "@/components/pendaftaran/wajib-masuk";
import BiodataForm from "@/components/pendaftaran/biodata-form";
import BerkasForm from "@/components/pendaftaran/berkas-form";
import { pesanFotoBelumAda, pesanPerbaikan, pesanSesudahSimpanBiodata } from "@/lib/domain/perbaikan";
import KeluargaForm from "@/components/pendaftaran/keluarga-form";
import PendidikanForm from "@/components/pendaftaran/pendidikan-form";
import PilihanProdi from "@/components/pendaftaran/pilihan-prodi";
import Finalisasi from "@/components/pendaftaran/finalisasi";
import JadwalSeleksi from "@/components/pendaftaran/jadwal-seleksi";
import PasFoto from "@/components/pendaftaran/pas-foto";
import KartuPeserta from "@/components/pendaftaran/kartu-peserta";
import HasilKelulusan from "@/components/pendaftaran/hasil-kelulusan";
import DaftarUlang from "@/components/pendaftaran/daftar-ulang";
import { galatField, PortalError, pesanGalat, useDetailPendaftaran, useFormOptions, useSimpan } from "@/lib/portal/api";
import { selesaiLangkah, susunLangkah } from "@/lib/portal/langkah";
import PembayaranFormulir from "@/components/pendaftaran/pembayaran-formulir";

function Wizard({ id }: { id: string }) {
   const detail = useDetailPendaftaran(id);
   const opsi = useFormOptions();
   const simpanBiodata = useSimpan<Record<string, unknown>>(`/${id}`);
   const [biodataTanpaFoto, setBiodataTanpaFoto] = useState(false);
   const { hash } = useLocation();
   const navigate = useNavigate();
   const dariHash = hash.slice(1);
   const setTab = (t: string) => navigate({ hash: t }, { replace: true });
   const lanjut = (t: string) => () => {
      setTab(t);
      window.scrollTo({ top: 0, behavior: "smooth" });
   };

   if (detail.isPending || opsi.isPending) return <Skeleton className="h-96 w-full rounded-2xl" />;
   if (detail.isError && detail.error instanceof PortalError && detail.error.status === 404) return <NotFound />;
   if (detail.isError || opsi.isError) return <QueryError onRetry={() => (detail.refetch(), opsi.refetch())} />;

   const d = detail.data;
   const LANGKAH = susunLangkah(d);
   const selesai = selesaiLangkah;
   const nasional = d.jalur === "NASIONAL";
   const terkunci = d.terkunci !== null;
   // Langkah hanya bisa dibuka bila semua langkah sebelumnya lengkap. Data yang sudah terkunci boleh dilihat bebas.
   const pertamaBelum = LANGKAH.findIndex((l) => l.value !== "finalisasi" && !selesai(d, l.value));
   const batas = terkunci || pertamaBelum === -1 ? LANGKAH.length - 1 : pertamaBelum;
   const indeksHash = LANGKAH.findIndex((l) => l.value === dariHash);
   const tab = LANGKAH[indeksHash === -1 ? 0 : Math.min(indeksHash, batas)].value;

   return (
      <>
         <PageHeader
            title={`${d.periode.jalur_pendaftaran.nama} · ${d.periode.gelombang.nama}`}
            description={`Kode pendaftar ${d.pendaftar.kode_pendaftar} · ${d.pendaftar.jenis_program_periode_pendaftaran.jenis_program.nama}`}
         >
            <Link to="/daftar" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
               <ArrowLeftIcon className="size-4" aria-hidden /> Pendaftaran saya
            </Link>
         </PageHeader>
         <PageContainer className="space-y-6 py-8">
            {terkunci && <FormAlert tone={d.pendaftar.finalisasi_data === "IYA" ? "success" : "error"} message={d.terkunci} />}
            <FormAlert message={pesanPerbaikan(d.perbaikan_berkas?.jumlah ?? 0, d.perbaikan_berkas?.batas ?? null)} />
            <FormAlert message={pesanFotoBelumAda(d.perbaikan_berkas?.foto_perlu ?? false)} />
            {!nasional && <JadwalSeleksi tahapan={d.tahapan_seleksi ?? []} />}
            <HasilKelulusan idPendaftar={id} kelulusan={d.kelulusan} />
            <DaftarUlang idPendaftar={id} daftarUlang={d.daftar_ulang} />
            {!nasional && <KartuPeserta idPendaftar={id} kartu={d.kartu} final={d.pendaftar.finalisasi_data === "IYA"} />}
            <Tabs value={tab} onValueChange={setTab}>
               <TabsList aria-label="Langkah pendaftaran" className="h-auto w-full flex-nowrap justify-start overflow-x-auto">
                  {LANGKAH.map((l, i) => (
                     <TabsTrigger
                        key={l.value}
                        value={l.value}
                        disabled={i > batas}
                        title={i > batas ? `Lengkapi ${LANGKAH[batas].label.toLowerCase()} terlebih dahulu` : undefined}
                        className="flex-none gap-1.5"
                     >
                        {i > batas ? (
                           <LockIcon className="size-4" aria-hidden />
                        ) : selesai(d, l.value) ? (
                           <CheckCircle2Icon className="size-4 text-primary" aria-hidden />
                        ) : (
                           <CircleIcon className="size-4" aria-hidden />
                        )}
                        {i + 1}. {l.label}
                     </TabsTrigger>
                  ))}
               </TabsList>
               <div className="pt-4">
                  <TabsContent value="biodata">
                     <BiodataForm
                        opsi={opsi.data}
                        awal={d.pendaftar}
                        errors={galatField(simpanBiodata.error)}
                        pesan={simpanBiodata.isError ? pesanGalat(simpanBiodata.error) : null}
                        menyimpan={simpanBiodata.isPending}
                        terkunci={terkunci}
                        labelSimpan="Simpan biodata"
                        onSubmit={(payload) =>
                           simpanBiodata.mutate(payload, {
                              // Tab berkas terkunci sampai ada pas foto: tetap di sini dan beri tahu alasannya.
                              onSuccess: () => (d.kelengkapan.foto ? lanjut(LANGKAH[1].value)() : setBiodataTanpaFoto(true)),
                           })
                        }
                     />
                     {biodataTanpaFoto && (
                        <div className="mt-4">
                           <FormAlert tone="success" message={pesanSesudahSimpanBiodata(d.kelengkapan.foto)} />
                        </div>
                     )}
                     <div className="mt-4">
                        <PasFoto idPendaftar={id} foto={d.foto} final={d.pendaftar.finalisasi_data === "IYA"} />
                     </div>
                  </TabsContent>
                  {d.tagihan_formulir && (
                     <TabsContent value="pembayaran">
                        <PembayaranFormulir
                           tagihan={d.tagihan_formulir}
                           memeriksa={detail.isFetching}
                           terakhirDiperiksa={detail.dataUpdatedAt}
                           onPeriksa={() => void detail.refetch()}
                           onLanjut={lanjut("berkas")}
                        />
                     </TabsContent>
                  )}
                  <TabsContent value="berkas">
                     <BerkasForm
                        idPendaftar={id}
                        terkunci={terkunci}
                        final={d.pendaftar.finalisasi_data === "IYA"}
                        onLanjut={lanjut("keluarga")}
                     />
                  </TabsContent>
                  <TabsContent value="keluarga">
                     <KeluargaForm
                        idPendaftar={id}
                        keluarga={d.keluarga}
                        opsi={opsi.data}
                        terkunci={terkunci}
                        prefillIbu={d.prefill_ibu}
                        onTersimpan={lanjut("pendidikan")}
                     />
                  </TabsContent>
                  <TabsContent value="pendidikan">
                     <PendidikanForm
                        idPendaftar={id}
                        awal={d.pendidikan}
                        terkunci={terkunci}
                        tanggalLahir={d.pendaftar.tanggal_lahir}
                        onTersimpan={lanjut(nasional ? "finalisasi" : "pilihan")}
                     />
                  </TabsContent>
                  {!nasional && (
                     <TabsContent value="pilihan">
                        <PilihanProdi idPendaftar={id} data={d} terkunci={terkunci} onLanjut={lanjut("finalisasi")} />
                     </TabsContent>
                  )}
                  <TabsContent value="finalisasi">
                     <Finalisasi idPendaftar={id} data={d} />
                  </TabsContent>
               </div>
            </Tabs>
         </PageContainer>
      </>
   );
}

export default function DetailPendaftaranPage() {
   const { id = "" } = useParams();
   return (
      <WajibMasuk>
         <Wizard id={id} />
      </WajibMasuk>
   );
}
