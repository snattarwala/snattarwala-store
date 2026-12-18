import { PostEditor } from "@/components/admin/blog/post-editor"

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <PostEditor key={id} postId={id} />
}
