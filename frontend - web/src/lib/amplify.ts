import { Amplify } from "aws-amplify";

export function configureAmplify() {
  Amplify.configure({
    Auth: {
      Cognito: {
        // IDs públicos do Cognito (os mesmos do app mobile); não são segredo.
        userPoolId: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID ?? "us-east-1_AWLbCZmGz",
        userPoolClientId: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID ?? "38hpjb8467f286o6l50tv03kr4",
      },
    },
  });
}
