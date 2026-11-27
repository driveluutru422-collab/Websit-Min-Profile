import { award, client } from "./misc";
import { post, postCategory } from "./post";
import { product } from "./product";
import { project } from "./project";
import { settings } from "./settings";
import { localeString, localeText } from "./shared";

export const schemaTypes = [localeString, localeText, settings, project, product, post, postCategory, client, award];
