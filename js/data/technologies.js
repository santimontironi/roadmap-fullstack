// Índice del contenido educativo: reúne el contenido de cada región, indexado por id de lugar.
import foundations from "./content/foundations.js";
import webVillage from "./content/web-village.js";
import frontend from "./content/frontend.js";
import backend from "./content/backend.js";
import database from "./content/database.js";
import mountains from "./content/mountains.js";
import deployment from "./content/deployment.js";
import projects from "./projects.js";

export const TECHNOLOGY_CONTENT = {
  ...foundations,
  ...webVillage,
  ...frontend,
  ...backend,
  ...database,
  ...mountains,
  ...deployment,
  ...projects,
};
