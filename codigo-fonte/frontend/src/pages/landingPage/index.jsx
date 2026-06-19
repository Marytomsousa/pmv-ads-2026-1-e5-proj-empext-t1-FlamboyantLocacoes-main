import Header from '../../components/Header'
import Hero from '../../components/Hero'
import CardChacaras from '../../components/card-chacaras'
import Galeria from '../../components/Galeria'
import ComoFunciona from '../../components/como-funciona'
import Atracoes from '../../components/atracoes'
import Footer from '../../components/footer'
import SiteFooter from '../../components/SiteFooter'

export default function LandingPages() {
    return(
    <>
        <Header />
        <Hero />
        <ComoFunciona />
        <CardChacaras />
        <Galeria />
        <Atracoes />
        <SiteFooter />
    </>
    )
}