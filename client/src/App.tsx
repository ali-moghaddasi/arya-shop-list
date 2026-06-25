import { Route, Switch, Redirect } from "wouter";
import { useAuth } from "./hooks/useAuth";
import Splash from "./pages/Splash";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ListDetails from "./pages/ListDetails";
import ListSettings from "./pages/ListSettings";
import CreateList from "./pages/CreateList";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Premium from "./pages/Premium";
import { useState } from "react";

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const { user, isLoading } = useAuth();

  if (!splashDone) {
    return <Splash onDone={() => setSplashDone(true)} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950">
      <div className="max-w-[430px] mx-auto min-h-screen relative">
        <Switch>
          <Route path="/auth" component={Auth} />
          {!user && <Redirect to="/auth" />}
          <Route path="/" component={Home} />
          <Route path="/list/:id" component={ListDetails} />
          <Route path="/list/:id/settings" component={ListSettings} />
          <Route path="/create-list" component={CreateList} />
          <Route path="/profile" component={Profile} />
          <Route path="/settings" component={Settings} />
          <Route path="/premium" component={Premium} />
          <Redirect to="/" />
        </Switch>
      </div>
    </div>
  );
}
