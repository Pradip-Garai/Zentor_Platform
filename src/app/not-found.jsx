import Link from "next/link"
import { Button } from "@/components/ui/button";
 
const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100vh] px-4 text-center">
        <h1 className="text-6xl bg-gradient-to-b from-gray-400 via-gray-200 to-gray-600 font-extrabold tracking-tighter text-transparent bg-clip-text pb-2 pr-2">404</h1>
        <h2 className="text-2xl font-semibold mb-4">Page Not Found</h2>
        <p className="text-gray-400 mb-8">Oops! The page you&apos;re looking for doesn&apos;t exist or has beed moved.</p>
        <Link href="/">
            <Button className="px-6 py-3">
                Return to Home
            </Button>
        </Link>
    </div>
  )
}

export default NotFound