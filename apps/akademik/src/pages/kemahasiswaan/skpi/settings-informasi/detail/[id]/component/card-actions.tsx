import { Button } from "@/components/ui/button";
import { Edit } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { endpoint } from "../../../utils";

export default function CardActions() {
   const { id } = useParams();

   return (
      <Button className="bg-yellow-600 hover:bg-yellow-700" asChild>
         <Link to={`${endpoint}/forms/${id}`}>
            <Edit /> Edit
         </Link>
      </Button>
   );
}
