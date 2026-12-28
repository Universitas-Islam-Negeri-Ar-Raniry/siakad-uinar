import CardDetail from "@/components/card-detail";
import { PageTransition } from "@/components/page-transition";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { queryClient } from "@/hooks/queryClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { ClipboardCheck, FileText, UserRound } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import BatalkanDialog from "../../component/batalkan-dialog";
import { DaftarJawaban } from "../../component/jawaban-dialog";
import LunasDialog from "../../component/lunas-dialog";
import { bisaDitandaiLunas, endpoint, type RegistrasiUlangDetail } from "../../utils";
import BerkasDaftarUlang from "./component/berkas-daftar-ulang";
import { TabBiodata } from "./component/data-pendaftar";
import KartuRingkasan from "./component/kartu-ringkasan";
import Tahapan from "./component/tahapan";

/** Query detail & jawaban (`/kelulusan/registrasi-ulang/:id...`) tidak ikut invalidasi `[endpoint]`, jadi dimuat ulang lewat awalan URL. */
const muatUlangDetail = () =>
   queryClient.invalidateQueries({ predicate: (q) => typeof q.queryKey[0] === "string" && q.queryKey[0].startsWith(`${endpoint}/`) });

const TABS = [
   { value: "daftar-ulang", label: "Daftar Ulang", icon: ClipboardCheck },
   { value: "biodata", label: "Biodata", icon: UserRound },
   { value: "berkas", label: "Berkas Daftar Ulang", icon: FileText },
] as const;

/** Tab aktif dari hash URL (mis. `#berkas`); hash tak dikenal kembali ke tab pertama. */
const tabDariHash = (hash: string) => TABS.find((t) => t.value === hash.replace(/^#/, ""))?.value ?? TABS[0].value;

export default function Index() {
   const { id = "" } = useParams();
   const { content, isLoading, error } = useGetQueryDetail<RegistrasiUlangDetail>({ endpoint, id, options: { retry: false } });
   const ada = !error && Boolean(content?.id);
   const location = useLocation();
   const navigate = useNavigate();
   const tab = tabDariHash(location.hash);

   return (
      <PageTransition>
         <CardDetail
            title="Registrasi Ulang"
            endpoint={endpoint}
            cardAction={
               ada ? (
                  <>
                     {bisaDitandaiLunas(content) ? <LunasDialog idPendaftar={[content.id]} disabled={false} label="Tandai lunas" onBerhasil={muatUlangDetail} /> : null}
                     {content.status === "MENUNGGU_PEMBAYARAN" ? <BatalkanDialog row={content} onBerhasil={muatUlangDetail} /> : null}
                     <Button variant="outline" asChild>
                        <Link to={`/pendaftar/detail/${content.id}`}>
                           <UserRound aria-hidden />
                           Data lengkap pendaftar
                        </Link>
                     </Button>
                  </>
               ) : null
            }
         >
            {error ? (
               <Empty>
                  <EmptyHeader>
                     <EmptyTitle>Data daftar ulang tidak ditemukan</EmptyTitle>
                     <EmptyDescription>Pendaftar belum diterima, kelulusannya belum diumumkan, atau tautannya salah.</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : (
               <Skeleton loading={isLoading || !ada} name="kelulusan_registrasi_ulang_detail">
                  {ada ? (
                     <div className="space-y-4">
                        <KartuRingkasan detail={content} />
                        {/* `replace` agar pindah tab tidak menambah riwayat browser. */}
                        <Tabs value={tab} onValueChange={(v) => navigate({ hash: v }, { replace: true })}>
                           <TabsList>
                              {TABS.map((t) => (
                                 <TabsTrigger key={t.value} value={t.value}>
                                    <t.icon aria-hidden /> {t.label}
                                 </TabsTrigger>
                              ))}
                           </TabsList>
                           <TabsContent value="daftar-ulang" className="pt-2">
                              <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                                 <Tahapan detail={content} />
                                 <section className="space-y-3 rounded-lg border p-4">
                                    <h3 className="font-medium">Jawaban Kuesioner</h3>
                                    {content.daftar_ulang ? (
                                       <DaftarJawaban idPendaftar={content.id} />
                                    ) : (
                                       <p className="text-sm text-muted-foreground">Pendaftar belum mengonfirmasi daftar ulang.</p>
                                    )}
                                 </section>
                              </div>
                           </TabsContent>
                           <TabsContent value="biodata" className="pt-2">
                              <TabBiodata id={content.id} />
                           </TabsContent>
                           <TabsContent value="berkas" className="pt-2">
                              <BerkasDaftarUlang id={content.id} />
                           </TabsContent>
                        </Tabs>
                     </div>
                  ) : null}
               </Skeleton>
            )}
         </CardDetail>
      </PageTransition>
   );
}
