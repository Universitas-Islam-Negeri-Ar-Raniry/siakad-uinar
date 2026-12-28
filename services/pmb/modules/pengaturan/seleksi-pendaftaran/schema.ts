import { paginationQuerySchema } from "../../../common/schema";

const tanggal = { type: "string", format: "date" };
/** Jam `HH:mm` atau `HH:mm:ss`. */
const jam = { type: "string", pattern: "^([01]\\d|2[0-3]):[0-5]\\d(:[0-5]\\d)?$" };

export const queryJadwalSeleksiPendaftaran = {
   ...paginationQuerySchema,
   properties: {
      ...paginationQuerySchema.properties,
      search: { type: "string" },
      // Frontend mengirim string kosong saat filter belum dipilih.
      id_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_jenis_seleksi: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
      id_jenis_program_periode_pendaftaran: { type: "string", anyOf: [{ format: "uuid" }, { maxLength: 0 }] },
   },
};

export const id_jadwal_seleksi_pendaftaran = {
   type: "object",
   required: ["id_jadwal_seleksi_pendaftaran"],
   properties: {
      id_jadwal_seleksi_pendaftaran: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

/**
 * Hanya waktu yang bisa diubah di sini (ruang diatur di halaman Ruang & Peserta); periode, tahapan seleksi, dan jenis program diambil dari baris yang ada.
 * Jadwal baru ditambahkan dari detail periode pendaftaran.
 */
export const payloadJadwalSeleksiPendaftaran = {
   type: "object",
   required: ["tanggal_mulai", "tanggal_selesai", "jam_mulai", "jam_selesai"],
   properties: {
      tanggal_mulai: tanggal,
      tanggal_selesai: tanggal,
      jam_mulai: jam,
      jam_selesai: jam,
   },
   additionalProperties: false,
};
