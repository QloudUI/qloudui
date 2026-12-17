import { Link, useInRouterContext } from "react-router";

/** QloudUI's own profile (@qloudui): the creator of everything in the Catalogue and the wallpaper library. Public, like any profile's link. */
export const QLOUDUI = "a93c3e37-bf06-412a-ba90-d86da94a398f";
/** "By QloudUI", opening that profile; only the words where there are no pages to open. */
export const ByUs = () => <>By {useInRouterContext() ? <Link to={`/profile?id=${QLOUDUI}`} className="text-ink-2 underline underline-offset-2 hover:text-ink">QloudUI</Link> : "QloudUI"}</>;
