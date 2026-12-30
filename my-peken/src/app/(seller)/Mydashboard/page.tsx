import CardSeller from "@/components/seller/dashboard/cardSeller"
import { Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,} from '@/components/ui/card';

export default function dashboardSeller() {
    return (
        <main >
            <div className="flex flex-col ">
                <div className="basis-1/3 shadow-lg">
                    <div className="flex flex-row p-3">
                        <img src="/Sakamoto.jpg" alt="" className="rounded-xl w-40 h-40  " />
                        <div className=" flex-col p-4 ">
                            <p className="font-bold text-2xl">Hallo,Nama</p>
                            <p className="text-xl"> ini kabar terbaru toko mu</p>
                        </div>
                    </div>
                </div>

                <div className="basis-2/3 shadow-lg   ">
                    <div className="flex flex-col">
                        <p className="font-bold text-2xl">Penting Hari Ini</p>
                        <p className="text-xl"> Aktivitas Hari Ini</p>                       
                        <div className="flex flex-wrap bg-mypeken-white devide-4 ">
                            
                            <Card className="h-50 w-90 border-1 border-mypeken-grey m-1  shadow-lg divide-y-2 p-4">
                                <CardHeader>
                                    <CardTitle className="text-2xl"> Pesan baru</CardTitle>
                                </CardHeader>
                                <CardContent >
                                    <CardDescription className="text-6xl p-6">
                                        2
                                    </CardDescription>
                                </CardContent>
                            </Card>
                            
                            <Card className="h-50 w-90 border-1 border-mypeken-grey m-1  shadow-lg divide-y-2 p-4">
                                <CardHeader>
                                    <CardTitle className="text-2xl">  Siap Kirim</CardTitle>
                                </CardHeader>
                                <CardContent >
                                    <CardDescription className="text-6xl p-6">
                                        1
                                    </CardDescription>
                                </CardContent>
                            </Card>
                            
                            <Card className="h-50 w-90 border-1 border-mypeken-grey m-1  shadow-lg divide-y-2 p-4">
                                <CardHeader>
                                    <CardTitle className="text-2xl"> Komplain Pesanan</CardTitle>
                                </CardHeader>
                                <CardContent >
                                    <CardDescription className="text-6xl p-6">
                                        0
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            
                            <Card className="h-50 w-90 border-1 border-mypeken-grey m-1  shadow-lg divide-y-2 p-4">
                                <CardHeader>
                                    <CardTitle className="text-2xl"> Chat Belum Dibaca</CardTitle>
                                </CardHeader>
                                <CardContent >
                                    <CardDescription className="text-6xl p-6">
                                        1
                                    </CardDescription>
                                </CardContent>
                            </Card>
                            
                            <Card className="h-50 w-90 border-1 border-mypeken-grey m-1  shadow-lg divide-y-2 p-4">
                                <CardHeader>
                                    <CardTitle className="text-2xl"> Diskusi Belum Dibaca</CardTitle>
                                </CardHeader>
                                <CardContent >
                                    <CardDescription className="text-6xl p-6">
                                        0
                                    </CardDescription>
                                </CardContent>
                            </Card>
                            
                            
                                                        
       
                        </div>
                    </div>
                </div>
            </div>

        </main>

    )
}