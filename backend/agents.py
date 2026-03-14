import asyncio
import random
from mock_db import execute_mock_kql

# Replace this with a real call in production
def call_openai(prompt: str) -> str:
    """
    Stubs the Azure OpenAI call that would normally classify a user's intent.
    
    Args:
        prompt (str): The raw text provided by the user.
        
    Returns:
        str: A stub string indicating which expert agent was selected based on keywords.
    """
    prompt_lower = prompt.lower()
    if "iics" in prompt_lower:
        return "Stub: routed to KQL Expert IICS"
    elif "adf" in prompt_lower:
        return "Stub: routed to KQL Expert ADF"
    else:
        return "Stub: routed to KQL Doctor"

class RouterAgent:
    """
    The orchestrator agent responsible for taking the initial user query,
    parsing intent (via LLM/OpenAI), answering the prompt internally,
    and delegating the task to a specific specialist sub-agent.
    """
    def __init__(self, emit_fn):
        self.emit_fn = emit_fn
        
    async def process_request(self, message: str, sid: str):
        """
        The main entrypoint for the RouterAgent. Follows a multi-step orchestration phase.
        
        Args:
            message (str): The text content from the user.
            sid (str): The session ID of the user requesting the action.
        """
        # 1. agent_start
        self.emit_fn('agent_start', {'message': f"Analyzing intent for: '{message}'"}, to=sid)
        
        await asyncio.sleep(10) # Simulating processing time
        
        # 2. reasoning_step for OpenAI Routing
        self.emit_fn('reasoning_step', {
            'agent': 'Router',
            'thought': 'Calling OpenAI to classify user intent...'
        }, to=sid)
        
        await asyncio.sleep(15)
        
        routing_result = call_openai(message)
        
        if "IICS" in routing_result:
            target_agent = "KQL Expert IICS"
        elif "ADF" in routing_result:
            target_agent = "KQL Expert ADF"
        else:
            target_agent = "KQL Doctor"
            
        self.emit_fn('reasoning_step', {
            'agent': 'Router',
            'thought': f'Classification complete: Selected {target_agent}'
        }, to=sid)
        
        await asyncio.sleep(0.5)
        
        # Dispatch to specific specialist agent
        await self.dispatch(target_agent, message, sid)
        
    async def dispatch(self, agent_name: str, message: str, sid: str):
        """
        Dispatches the parsed intent to the chosen specialist agent. 
        The specialist executes its query and sends the final response formatting back to the client.
        
        Args:
            agent_name (str): The name of the specialized proxy agent.
            message (str): The original user prompt.
            sid (str): The user's active socket session ID.
        """
        self.emit_fn('reasoning_step', {
            'agent': agent_name, 
            'thought': f'Received task from Router based on user input.'
        }, to=sid)
        
        await asyncio.sleep(1)
        
        self.emit_fn('reasoning_step', {
            'agent': agent_name,
            'thought': f'Generating KQL query...'
        }, to=sid)
        
        await asyncio.sleep(1)
        
        # Determine delay here so we can inform the user
        delay = random.randint(20, 120)
        
        # 4. query_running
        self.emit_fn('query_running', {
            'agent': agent_name,
            'message': f'Mocking DB query (estimated: ~{delay}s)...'
        }, to=sid)
        
        # 5. Mock DB call
        result_json = await execute_mock_kql(agent_name, delay=delay)
        
        # 6. final_answer
        mock_kql = f"// Sample generated KQL for {agent_name}\nsearch * | limit 50"
        
        self.emit_fn('final_answer', {
            'agent': agent_name,
            'kql': mock_kql,
            'result': result_json
        }, to=sid)
