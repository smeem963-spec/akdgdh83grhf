// Remove presentation breadcrumbs on every page, including imported snapshots.
export function renderStoreBreadcrumb($) {
 $('.breadcrumb-bar').remove();
 $('link[href^="/store-breadcrumb.css"]').remove();
}
