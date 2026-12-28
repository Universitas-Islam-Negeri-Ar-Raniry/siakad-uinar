import type { Agama } from "@/lib/types/agama";
import type { AlatTransportasi } from "@/lib/types/alat_transportasi";
import { ayahFormDefaults, transformAyah, type Ayah, type AyahFormValues } from "@/lib/types/ayah";
import { ibuFormDefaults, transformIbu, type Ibu, type IbuFormValues } from "@/lib/types/ibu";
import type { JalurPendaftaran } from "@/lib/types/jalur_pendaftaran";
import type { JenisTinggal } from "@/lib/types/jenis_tinggal";
import type { JenjangPend } from "@/lib/types/jenjang_pend";
import type { KebutuhanKhusus } from "@/lib/types/kebutuhan_khusus";
import { mahasiswaFormDefaults, transformMahasiswa, type Mahasiswa, type MahasiswaFormValues } from "@/lib/types/mahasiswa";
import type { Negara } from "@/lib/types/negara";
import type { Pekerjaan } from "@/lib/types/pekerjaan";
import type { Pembiayaan } from "@/lib/types/pembiayaan";
import type { Penghasilan } from "@/lib/types/penghasilan";
import type { Periode } from "@/lib/types/periode";
import type { ProgramStudi } from "@/lib/types/program_studi";
import {
   riwayatPendidikanFormDefaults,
   transformRiwayatPendidikan,
   type RiwayatPendidikan,
   type RiwayatPendidikanFormValues,
} from "@/lib/types/riwayat_pendidikan";
import type { SistemKuliah } from "@/lib/types/sistem_kuliah";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { transformWali, waliFormDefaults, type Wali, type WaliFormValues } from "@/lib/types/wali";

export const endpoint = "/portal/mahasiswa";

type AppFormsValues = {
   mahasiswa: MahasiswaFormValues;
   riwayat_pendidikan: RiwayatPendidikanFormValues;
   ayah: AyahFormValues;
   ibu: IbuFormValues;
   wali: WaliFormValues;
};

export const appFormsValues = {
   mahasiswa: mahasiswaFormDefaults,
   riwayat_pendidikan: riwayatPendidikanFormDefaults,
   ayah: ayahFormDefaults,
   ibu: ibuFormDefaults,
   wali: waliFormDefaults,
} as AppFormsValues;

export const transformPayload = (payload: AppFormsValues) => {
   return {
      mahasiswa: transformMahasiswa({ ...payload.mahasiswa }),
      riwayat_pendidikan: transformRiwayatPendidikan({ ...payload.riwayat_pendidikan }),
      ayah: transformAyah({ ...payload.ayah }),
      ibu: transformIbu({ ...payload.ibu }),
      wali: transformWali({ ...payload.wali }),
   };
};

export interface ContentOptions {
   jalur_pendaftaran?: JalurPendaftaran[];
   periode?: Periode[];
   program_studi?: ProgramStudi[];
   pembiayaan?: Pembiayaan[];
   tahun_kurikulum?: TahunKurikulum[];
   sistem_kuliah?: SistemKuliah[];
   agama?: Agama[];
   negara?: Negara[];
   jenis_tinggal?: JenisTinggal[];
   alat_transportasi?: AlatTransportasi[];
   pekerjaan?: Pekerjaan[];
   penghasilan?: Penghasilan[];
   jenjang_pend?: JenjangPend[];
   kebutuhan_khusus?: KebutuhanKhusus[];
}

export interface ContentDetail {
   riwayat_pendidikan: RiwayatPendidikan;
   mahasiswa: Mahasiswa;
   ayah: Ayah;
   ibu: Ibu;
   wali: Wali;
}
