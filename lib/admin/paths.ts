/** Address of a locked file. Each part is encoded because names hold spaces and "&". */
export function fileHref(path: string): string {
  return `/admin/files/${path.split("/").map(encodeURIComponent).join("/")}`;
}

export function folderHref(path: string): string {
  return path ? `/admin/folders?in=${encodeURIComponent(path)}` : "/admin/folders";
}
