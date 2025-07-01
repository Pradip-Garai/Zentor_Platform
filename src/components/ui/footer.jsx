import Image from "next/image";

export function Footer() {

    return (        
    <footer className="py-6 md:px-8 bg-black/70 md:py-0 w-full overflow-hidden">
            <div className="container max-w-screen-xl mx-auto px-4 flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
                <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
                    <Image
                        src="/zentor2.svg"
                        alt="Zentor Logo"
                        width={70}
                        height={70}
                        className="mt-1"
                    />
                    <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
                        © 2025 Zentor. Made with ❤️ by the Zentor Team.
                    </p>
                </div>
                <div className="flex gap-4">
                    <p className="text-sm text-center text-muted-foreground max-w-xl mx-auto">
                        A calm and focused guide on your journey to success.
                    </p>
                </div>

            </div>
        </footer>
    );
}