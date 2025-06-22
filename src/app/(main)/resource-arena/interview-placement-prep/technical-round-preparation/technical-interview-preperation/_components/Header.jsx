"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import React, { useEffect } from "react";

function Header() {
  const path = usePathname();
  useEffect(() => {
    console.log(path);
  }, []);

  return (
    <div className="flex p-4 items-center justify-between bg-black backdrop-blur-lg shadow-md rounded-b-2xl">
      <Image
        src="/logo.svg"
        alt="logo"
        width={150}
        height={40}
        style={{
          width: "auto",
          height: "40px",
        }}
        priority
      />
      {/* Add your own user/account button here if needed */}
    </div>
  );
}

export default Header;
