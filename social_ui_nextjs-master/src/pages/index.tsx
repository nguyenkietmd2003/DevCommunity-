import { AdminLayout } from "@layouts/admin-layout";
import Home from "@features/home/container/SectionHome";
import SectionListPost from "@features/home/container/SectionListPort";

function HomePage() {


  return (
    < >
    <Home/>
    <SectionListPost/>
    </>
  );
}

 
HomePage.getLayout = function getLayout(page) {
  return <AdminLayout isAuth={true}>{page}</AdminLayout>;
};

export default HomePage;