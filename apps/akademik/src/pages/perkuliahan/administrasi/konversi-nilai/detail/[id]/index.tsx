import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";

export default function Index() {
   const { id: id_status_semester } = useParams();

   const { content, isLoading } = useGetQueryDetail({
      id: id_status_semester,
      endpoint,
   });

   console.log(content);

   if (isLoading) {
      return <div>loading...</div>;
   }

   return <CardDetail title="" endpoint={endpoint}></CardDetail>;
}
