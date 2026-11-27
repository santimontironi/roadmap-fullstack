import { REGIONS, LOCATIONS } from "../data/regions.js";
import { TECHNOLOGY_CONTENT } from "../data/technologies.js";

/**
 * Acceso de solo lectura al roadmap: une la ubicación de cada lugar con su contenido educativo.
 */
export function createRoadmap() {
  const regions = [...REGIONS].sort((a, b) => a.order - b.order);
  const regionById = new Map(regions.map((region) => [region.id, region]));
  const regionOrder = new Map(regions.map((region) => [region.id, region.order]));

  const technologies = LOCATIONS
    .map((location) => {
      const content = TECHNOLOGY_CONTENT[location.id];
      if (!content) {
        console.warn(`Falta el contenido educativo de "${location.id}".`);
        return null;
      }
      return { ...location, ...content, isProject: location.region === "citadel" };
    })
    .filter(Boolean)
    .sort((a, b) => regionOrder.get(a.region) - regionOrder.get(b.region));

  const techById = new Map(technologies.map((tech) => [tech.id, tech]));
  const conceptIds = new Map(technologies.map((tech) => [tech.id, tech.concepts.map((concept) => concept.id)]));

  return {
    getRegions: () => regions,
    getRegion: (id) => regionById.get(id),
    getAllTechnologies: () => technologies,
    getTechnology: (id) => techById.get(id),
    getTechnologiesByRegion: (regionId) => technologies.filter((tech) => tech.region === regionId),
    getConceptIds: (techId) => conceptIds.get(techId) ?? [],
    // Tecnología anterior y siguiente en el orden global del recorrido.
    getAdjacent(techId) {
      const index = technologies.findIndex((tech) => tech.id === techId);
      return { previous: technologies[index - 1] ?? null, next: technologies[index + 1] ?? null };
    },
  };
}
