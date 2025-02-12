"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { ToastProvider, Toast, ToastTitle, ToastDescription, ToastViewport, useToast } from "../components/ui/toast"
import Image from "next/image"
import { useKeyContext } from "../context/KeyContext"
import { jwtDecode } from 'jwt-decode' // Correct import
import forge from "node-forge"
import { encryptWithRSA, decryptBody } from "../lib/crypto-utils-new"; // Import encryption and decryption methods


// Function to Encrypt Data with RSA

const LoginPage: React.FC = () => {
  const [email, setEmail] = React.useState<string>("")
  const [password, setPassword] = React.useState<string>("")
  const [loading, setLoading] = React.useState<boolean>(false)
  const router = useRouter()
  const { open, message, setOpen, showToast } = useToast()
  const { jwt, setSharedKey, setJwt, setRole } = useKeyContext()

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const aesKey = forge.util.encode64(forge.random.getBytesSync(32)); // Generate AES Key

      console.log("Encrypted Payload:", encryptWithRSA({ email, password, AESkey: aesKey })) // Debug: Log the encrypted payload

      const response = await fetch("https://fuse-backend-r4tx.onrender.com/FUSE/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ encryptedBody: encryptWithRSA({ email, password, AESkey: aesKey }) }), // Send the encrypted payload directly
      })

      if (response.ok) {
        const responseData = await response.json()
        console.log("Response Data:", responseData) // Debug: Log the response data

        const decryptedData = decryptBody(responseData, aesKey)
        const { jwt } = decryptedData
        setJwt(jwt)
        setSharedKey(aesKey) // Save the AES key for future use

        // Store JWT in localStorage
        localStorage.setItem('jwt', jwt)
        localStorage.setItem('sharedKey', aesKey)

        // Decode the JWT token to extract the role
        const decodedToken: any = jwtDecode(jwt)
        const { role } = decodedToken
        console.log("Decoded role:", role) // Debug: Print the extracted role
        setRole(role) // Save the role in context

        // Set a timeout to log out the user after 30 minutes
        setTimeout(() => {
          handleLogout()
        }, 30 * 60 * 1000) // 30 minutes in milliseconds

        router.push("/Dashboard/customer-to-customer")
      } else {
        const errorData = await response.json()
        console.error('Error response:', errorData)
        showToast("Invalid credentials", "Please check your email and password and try again.", "destructive")
      }
    } catch (error) {
      console.error('Error during login:', error)
      showToast("Error", "Failed to login. Please try again.", "destructive")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setJwt(null)
    setRole(null)
    localStorage.removeItem('jwt')
    localStorage.removeItem('sharedKey')
    router.push("/") // Redirect to login page
  }

  return (
    <ToastProvider>
      <div className="flex min-h-screen items-center justify-center bg-gray-100">
        <Card className="w-full max-w-md p-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Login</CardTitle>
                <CardDescription>
                  Access your account
                </CardDescription>
              </div>
              <Image
                priority={true}
                src="/FuseLogo.png"
                alt="Fuse Logo"
                width={50}
                height={50}
                className="ml-2"
              />
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLoginSubmit}>
              <div className="mb-4">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="mb-4">
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <span className="mr-2">Loading...</span>
                    <div className="spinner-border animate-spin inline-block w-4 h-4 border-4 border-t-transparent border-white rounded-full"></div>
                  </>
                ) : (
                  "Login"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        <ToastViewport />
        <Toast open={open} onOpenChange={setOpen} variant={message.variant}>
          <ToastTitle>{message.title}</ToastTitle>
          <ToastDescription>{message.description}</ToastDescription>
        </Toast>
      </div>
      {jwt && (
        <div className="mt-4 p-4 bg-white shadow-md rounded-md">
          <h2 className="text-lg font-bold">JWT Token:</h2>
          <pre className="break-words">{jwt}</pre>
        </div>
      )}
    </ToastProvider>
  )
}

export default LoginPage