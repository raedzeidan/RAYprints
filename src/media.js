// Bundled thumbnails: no additional HTTP requests. Keep legacy asset URLs and
// original photos in storage unchanged, including all images uploaded by users.
import baby from './media/dc95dec65a82cc9e.webp?inline';
import prayer from './media/e72a70e9cf9c3249.webp?inline';
import gifts from './media/08b80904cdc936df.webp?inline';
import mugs from './media/0478815a8424b4ee.webp?inline';
export {default as logo} from './media/logo-192.png?inline';
const thumbnails={
 '/assets/dc95dec65a82cc9e.png':baby,
 '/assets/e72a70e9cf9c3249.png':prayer,
 '/assets/08b80904cdc936df.png':gifts,
 '/assets/0478815a8424b4ee.png':mugs,
};
export const photoSource=source=>thumbnails[source]||source;
