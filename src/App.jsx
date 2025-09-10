import React, { useState } from "react";
import "./App.css";
import "./style"
import Auth from "./component/auth/Auth";
import 'leaflet/dist/leaflet.css';
import { BrowserRouter, Route, Switch } from "react-router-dom";
const Login = React.lazy(() => import("./component/Login/Login"));
const Layout = React.lazy(() => import("./container/layout"));

function App() {
  const [count, setCount] = useState(0);

  return (
    <Auth>
    <BrowserRouter>
      <React.Suspense>
        <Switch>
          <Route path="/" name="หน้าแรก" render={(props) => <Layout {...props} />} />
        </Switch>
      </React.Suspense>
    </BrowserRouter>
  </Auth>
  );
}

export default App;
