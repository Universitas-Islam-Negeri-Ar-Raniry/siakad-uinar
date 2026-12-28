/**
 * Peta folder Google Drive untuk berkas yang diunggah melalui service PMB.
 */
export const pmbStorage = {
   referensi: {
      seleksi: {
         "syarat-seleksi": "1L97spwjRV1R046t-B-KQ6KZWEpgracRy",
      },
   },
   pmb: {
      id: "1-EqAg75-FdV2j3MEPHL98v1A2CK2ZD1O",
      "syarat-seleksi": {
         id: "1L97spwjRV1R046t-B-KQ6KZWEpgracRy",
         /** Berkas syarat yang diunggah pendaftar lewat portal; berisi data pribadi, jangan dibagikan publik. */
         "berkas-pendaftar": "11qunWohH5wgq_sWrwJvcuePfqs1CJ9Ai",
      },
      /** Pas foto pendaftar; sementara memakai folder berkas pendaftar (sama-sama data pribadi). */
      "foto-pendaftar": "11qunWohH5wgq_sWrwJvcuePfqs1CJ9Ai",
   },
} as const;
