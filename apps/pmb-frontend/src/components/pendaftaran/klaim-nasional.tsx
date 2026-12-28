import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeftIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import QueryError from "@/components/query-error";
import { useSession } from "@/lib/auth-client";
import { formatTanggal } from "@/lib/domain/format";
import { galatField, periksaKlaim, PortalError, pesanGalat, useFormOptions, useKlaimNasional, type RingkasanKlaim } from "@/lib/portal/api";
import { wajib } from "@/lib/portal/form";
import BiodataForm from "./biodata-form";
import DateField from "./date-field";
import { TextField } from "./fields";

interface Kunci {
   nomor_ujian: string;
   tanggal_lahir: string;
   nama_ibu: string;
}

const PESAN_TERLALU_BANYAK = "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.";

/** Pesan galat klaim; 429 diganti pesan seragam. */
function pesanKlaim(error: unknown) {
   return error instanceof PortalError && error.status === 429 ? PESAN_TERLALU_BANYAK : pesanGalat(error);
}

/** Pendaftaran sudah ada untuk klaim ini (409): buka langsung. */
function idSudahAda(error: unknown) {
   return error instanceof PortalError && error.status === 409 ? (error.data as { id?: string } | undefined)?.id : undefined;
}

/** Peserta lulus seleksi nasional: periksa data, lalu lengkapi biodata untuk membuat pendaftaran. */
export default function KlaimNasional() {
   const navigate = useNavigate();
   const opsi = useFormOptions();
   const { data: session } = useSession();
   const klaim = useKlaimNasional();
   const [kunci, setKunci] = useState<Kunci | null>(null);
   const [ringkasan, setRingkasan] = useState<RingkasanKlaim | null>(null);
   const [memeriksa, setMemeriksa] = useState(false);
   const [galatPeriksa, setGalatPeriksa] = useState<string | null>(null);

   async function periksa(e: FormEvent<HTMLFormElement>) {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const input: Kunci = { nomor_ujian: wajib(f, "nomor_ujian").trim(), tanggal_lahir: wajib(f, "tanggal_lahir"), nama_ibu: wajib(f, "nama_ibu").trim() };
      setMemeriksa(true);
      setGalatPeriksa(null);
      try {
         const hasil = await periksaKlaim(input);
         setKunci(input);
         setRingkasan(hasil);
      } catch (error) {
         const ada = idSudahAda(error);
         if (ada) return navigate(`/daftar/${ada}`, { replace: true });
         setGalatPeriksa(pesanKlaim(error));
      } finally {
         setMemeriksa(false);
      }
   }

   if (opsi.isPending) return <Skeleton className="h-96 w-full rounded-2xl" />;
   if (opsi.isError) return <QueryError onRetry={() => opsi.refetch()} />;

   if (!kunci || !ringkasan) {
      return (
         <form onSubmit={periksa} className="max-w-xl space-y-5">
            <p className="text-sm text-muted-foreground">Masukkan data yang tercatat pada hasil seleksi nasional Anda. Data harus sama persis agar dapat diklaim.</p>
            <TextField label="Nomor ujian" name="nomor_ujian" wajib maxLength={100} autoComplete="off" />
            <DateField label="Tanggal lahir" name="tanggal_lahir" wajib tahunTampil={new Date().getFullYear() - 18} />
            <TextField label="Nama ibu kandung" name="nama_ibu" wajib maxLength={100} autoComplete="off" />
            <FormAlert message={galatPeriksa} />
            <Button type="submit" disabled={memeriksa}>
               {memeriksa ? <Spinner /> : <SearchIcon aria-hidden />}
               Periksa data
            </Button>
         </form>
      );
   }

   const errors = galatField(klaim.error);

   return (
      <div className="space-y-6">
         <div className="space-y-1 rounded-2xl bg-muted/50 p-4 text-sm">
            <p className="font-semibold">Data Anda ditemukan</p>
            <p>
               {ringkasan.nama} · lahir {formatTanggal(ringkasan.tanggal_lahir.slice(0, 10))}
            </p>
            <p className="text-muted-foreground">
               {ringkasan.prodi} · {ringkasan.jenis_program}
            </p>
            <p className="text-muted-foreground">
               {ringkasan.periode.jalur} · {ringkasan.periode.gelombang}
            </p>
            <Button type="button" variant="ghost" size="sm" className="-ml-2 mt-1" onClick={() => (setKunci(null), setRingkasan(null), klaim.reset())}>
               <ArrowLeftIcon aria-hidden /> Ubah isian
            </Button>
         </div>
         <BiodataForm
            opsi={opsi.data}
            emailAwal={session?.user.email}
            errors={errors}
            pesan={klaim.isError ? pesanKlaim(klaim.error) : null}
            menyimpan={klaim.isPending}
            labelSimpan="Klaim dan lanjutkan"
            dikunci={{ nama_mahasiswa: ringkasan.nama, tanggal_lahir: kunci.tanggal_lahir }}
            onSubmit={(payload) =>
               klaim.mutate(
                  { ...payload, nomor_ujian: kunci.nomor_ujian, nama_ibu: kunci.nama_ibu },
                  {
                     onSuccess: (data) => navigate(`/daftar/${data.id}`, { replace: true }),
                     onError: (error) => {
                        const ada = idSudahAda(error);
                        if (ada) navigate(`/daftar/${ada}`, { replace: true });
                     },
                  },
               )
            }
         />
      </div>
   );
}
