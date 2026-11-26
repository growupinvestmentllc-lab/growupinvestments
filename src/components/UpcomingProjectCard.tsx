import { Link } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { investorUpcomingProjects } from "@/lib/investor-opportunities";

type UpcomingProject = ReturnType<typeof investorUpcomingProjects>[number];

export function UpcomingProjectCard({ project }: { project: UpcomingProject }) {
  return <article className="card-soft overflow-hidden" aria-label={`Proyecto ${project.address}`}>
    <img src={project.image} alt={project.address} className="aspect-[16/9] w-full object-cover" />
    <div className="p-5">
      <span className="inline-flex rounded-full bg-status-construction px-2 py-1 text-xs font-medium text-status-construction-foreground">{project.status}</span>
      <h3 className="mt-4 text-lg font-semibold text-foreground">{project.address}</h3>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{project.location}</p>
      {project.model && <p className="mt-4 text-sm text-foreground">Modelo: {project.model}</p>}
      {project.sqft_living != null && (
        <p className="mt-2 text-sm text-foreground">
          Superficie cerrada: {Number(project.sqft_living).toLocaleString("es-AR")} sqft ({Math.round(Number(project.sqft_living) / 10.7639)} m²)
        </p>
      )}
      {project.sqft_total != null && (
        <p className="mt-2 text-sm text-muted-foreground">
          Superficie total: {Number(project.sqft_total).toLocaleString("es-AR")} sqft ({Math.round(Number(project.sqft_total) / 10.7639)} m²)
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">Casa lista para comenzar la construcción</p>
      <Button asChild className="mt-5 w-full"><Link to="/contact" search={{ opportunity_name: project.address }}>Quiero saber más <ArrowRight className="h-4 w-4" /></Link></Button>
    </div>
  </article>;
}